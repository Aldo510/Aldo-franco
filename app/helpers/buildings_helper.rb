module BuildingsHelper
  CLOUDFRONT_HOST = "https://d3tlw7q61ww5gp.cloudfront.net".freeze

  def building_image_url(image, resize_to_limit: [1800, 1800])
    if active_storage_image?(image)
      active_storage_image_url(image, resize_to_limit: resize_to_limit)
    else
      legacy_building_image_url(image)
    end
  rescue ActiveStorage::FileNotFoundError
    building = image.record
    paths = image.name == "fullscreen_images" ? building.imagesori : building.images
    original = paths.find { |path| File.basename(path) == image.filename.to_s }
    fallback = original || building.thumbnail.presence || paths.first
    fallback ? legacy_building_image_url(fallback) : image.url
  end

  def building_image_tag(image, **options)
    image_tag(
      building_image_url(image, resize_to_limit: options.delete(:resize_to_limit) || [1800, 1800]),
      options
    )
  end

  def building_lazy_image_tag(image, **options)
    tag.img(
      {
        "data-lazy": building_image_url(image, resize_to_limit: options.delete(:resize_to_limit) || [1800, 1800])
      }.merge(options)
    )
  end

  def active_storage_image?(image)
    image.respond_to?(:variant)
  end

  def legacy_building_image_url(path)
    return path if path.to_s.match?(%r{\Ahttps?://})

    if path.to_s.start_with?("thumbnail/", "buildingsorigin/") && !path.include?("..")
      candidates = [path]
      candidates << "thumbnail/#{File.basename(path)}" if path.start_with?("thumbnail/")
      local = candidates.find do |candidate|
        Rails.root.join("app/assets/images", candidate).file?
      end
      return image_path(local) if local
    end

    escaped_path = path.to_s.split("/").map { |segment| ERB::Util.url_encode(segment) }.join("/")
    "#{CLOUDFRONT_HOST}/#{escaped_path}"
  end

  private

  def active_storage_image_url(image, resize_to_limit:)
    return image.url unless Gem.loaded_specs.key?("image_processing")

    image.variant(resize_to_limit: resize_to_limit, saver: { quality: 78, strip: true }).processed.url
  rescue LoadError
    image.url
  end
end
